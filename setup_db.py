#!/usr/bin/env python3
"""Repeatable database setup for Saveling.

Usage:
    python setup_db.py                 # Apply schema only
    python setup_db.py --seed          # Apply schema + seed data
    python setup_db.py --reset         # Drop and recreate database + schema
    python setup_db.py --reset --seed  # Full reset with seed data
"""

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

SQL_DIR = Path(__file__).parent / "sql"
DB_NAME = "saveling"


def get_connection_info(profile: str) -> dict:
    """Get Lakebase connection details from Databricks CLI."""
    project = os.environ.get("LAKEBASE_PROJECT", "saveling")
    branch = os.environ.get("LAKEBASE_BRANCH", "production")
    endpoint = os.environ.get("LAKEBASE_ENDPOINT", "primary")

    endpoint_path = f"projects/{project}/branches/{branch}/endpoints/{endpoint}"
    branch_path = f"projects/{project}/branches/{branch}"

    result = subprocess.run(
        ["databricks", "postgres", "list-endpoints", branch_path,
         "--profile", profile, "--output", "json"],
        capture_output=True, text=True, check=True,
    )
    endpoints = json.loads(result.stdout)
    host = endpoints[0]["status"]["hosts"]["host"]

    result = subprocess.run(
        ["databricks", "postgres", "generate-database-credential", endpoint_path,
         "--profile", profile, "--output", "json"],
        capture_output=True, text=True, check=True,
    )
    token = json.loads(result.stdout)["token"]

    result = subprocess.run(
        ["databricks", "current-user", "me",
         "--profile", profile, "--output", "json"],
        capture_output=True, text=True, check=True,
    )
    email = json.loads(result.stdout)["userName"]

    return {"host": host, "token": token, "user": email}


def run_psql(conn: dict, database: str, sql: str = None, file: str = None):
    """Run SQL via psql."""
    connstr = f"host={conn['host']} port=5432 dbname={database} user={conn['user']} sslmode=require"
    env = {**os.environ, "PGPASSWORD": conn["token"]}

    cmd = ["psql", connstr]
    if sql:
        cmd.extend(["-c", sql])
    elif file:
        cmd.extend(["-f", file])

    result = subprocess.run(cmd, env=env, capture_output=True, text=True)
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        for line in result.stderr.splitlines():
            if "NOTICE" not in line:
                print(line, file=sys.stderr)
    if result.returncode != 0 and not (file and result.returncode == 0):
        pass
    return result.returncode


def main():
    parser = argparse.ArgumentParser(description="Saveling database setup")
    parser.add_argument("--seed", action="store_true", help="Load seed data")
    parser.add_argument("--reset", action="store_true", help="Drop and recreate database")
    parser.add_argument("--profile", default=os.environ.get("DATABRICKS_PROFILE", "DEFAULT"))
    args = parser.parse_args()

    print(f"Using Databricks profile: {args.profile}")
    conn = get_connection_info(args.profile)
    print(f"Connected to: {conn['host']} as {conn['user']}")

    if args.reset:
        print(f"\nDropping database '{DB_NAME}'...")
        run_psql(conn, "postgres", sql=f"DROP DATABASE IF EXISTS {DB_NAME};")

    print(f"\nCreating database '{DB_NAME}' (if not exists)...")
    exists = run_psql(conn, "postgres", sql=f"SELECT 1 FROM pg_database WHERE datname = '{DB_NAME}';")
    # Create DB only if it doesn't exist (psql returns no rows)
    run_psql(conn, "postgres", sql=f"CREATE DATABASE {DB_NAME};")

    print("\nApplying schema...")
    rc = run_psql(conn, DB_NAME, file=str(SQL_DIR / "schema.sql"))
    if rc != 0:
        print("Schema application failed!", file=sys.stderr)
        sys.exit(1)
    print("Schema applied successfully.")

    if args.seed:
        print("\nLoading seed data...")
        rc = run_psql(conn, DB_NAME, file=str(SQL_DIR / "seed.sql"))
        if rc != 0:
            print("Seed data failed!", file=sys.stderr)
            sys.exit(1)
        print("Seed data loaded successfully.")

    print("\nDone!")


if __name__ == "__main__":
    main()
