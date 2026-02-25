import os
from databricks.sdk import WorkspaceClient

IS_DATABRICKS_APP = bool(os.environ.get("DATABRICKS_APP_NAME"))

APP_SECRET = os.environ.get("APP_SECRET")
if not APP_SECRET:
    if IS_DATABRICKS_APP:
        raise RuntimeError("APP_SECRET environment variable is required")
    APP_SECRET = "dev-secret-change-me"  # local dev only


def get_workspace_client() -> WorkspaceClient:
    if IS_DATABRICKS_APP:
        return WorkspaceClient()
    profile = os.environ.get("DATABRICKS_PROFILE", "DEFAULT")
    return WorkspaceClient(profile=profile)


def get_oauth_token() -> str:
    client = get_workspace_client()
    project = os.environ.get("LAKEBASE_PROJECT", "saveling")
    branch = os.environ.get("LAKEBASE_BRANCH", "production")
    endpoint = os.environ.get("LAKEBASE_ENDPOINT", "primary")
    endpoint_path = f"projects/{project}/branches/{branch}/endpoints/{endpoint}"
    credential = client.postgres.generate_database_credential(endpoint_path)
    if credential.token:
        return credential.token
    raise RuntimeError("Failed to obtain database credential")


def get_workspace_host() -> str:
    if IS_DATABRICKS_APP:
        host = os.environ.get("DATABRICKS_HOST", "")
        if host and not host.startswith("http"):
            host = f"https://{host}"
        return host
    client = get_workspace_client()
    return client.config.host
