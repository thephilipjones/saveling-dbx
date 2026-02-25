import { Link } from "react-router-dom";
import { DollarSign, PiggyBank, ShoppingCart, HandHeart } from "lucide-react";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background-beige flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="w-20 h-20 bg-primary-green rounded-full flex items-center justify-center mx-auto mb-6">
          <DollarSign className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-sans font-bold text-main-text mb-3">Saveling</h1>
        <p className="text-lg text-muted-text mb-8">
          Teach your children the power of saving, spending, and giving
        </p>

        <div className="flex justify-center gap-6 mb-10">
          {[
            { icon: ShoppingCart, label: "Spend" },
            { icon: PiggyBank, label: "Save" },
            { icon: HandHeart, label: "Give" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <div className="w-14 h-14 bg-white rounded-xl shadow-md flex items-center justify-center">
                <Icon className="w-7 h-7 text-primary-green" />
              </div>
              <span className="text-sm text-muted-text font-medium">{label}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/auth/signup"
            className="px-8 py-3 bg-primary-green text-white font-sans font-semibold rounded-lg hover:bg-primary-green-dark transition-colors"
          >
            Create Account
          </Link>
          <Link
            to="/auth/login"
            className="px-8 py-3 border-2 border-primary-green text-primary-green font-sans font-semibold rounded-lg hover:bg-primary-green/5 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
