import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { UserRole } from '@/types';
import { Shield, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<UserRole>('vendor');
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogin = () => {
    login(selectedRole);
    navigate(selectedRole === 'admin' ? '/admin' : '/vendor/billing');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            {/* Left Side - Branding */}
            <div className="lg:w-1/2 bg-gradient-to-br from-slate-800 to-slate-900 p-12 flex flex-col justify-center items-center text-white">
              <div className="mb-8">
                <Logo size="lg" showText={true} />
              </div>
              <h1 className="text-4xl font-bold mb-4 text-center">
                {t('login.welcome')}
              </h1>
              <p className="text-slate-300 text-center text-lg">
                {t('login.select_role')}
              </p>
            </div>

            {/* Right Side - Role Selection */}
            <div className="lg:w-1/2 p-12">
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-8 text-center">
                  Choose Your Role
                </h2>
                
                <div className="space-y-4">
                  <button
                    onClick={() => setSelectedRole('admin')}
                    className={cn(
                      'w-full p-6 rounded-xl border-2 transition-all duration-200 flex items-center space-x-4',
                      selectedRole === 'admin'
                        ? 'border-blue-500 bg-blue-50 shadow-lg'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    )}
                  >
                    <div className={cn(
                      'p-3 rounded-full',
                      selectedRole === 'admin' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
                    )}>
                      <Shield className="h-8 w-8" />
                    </div>
                    <div className="text-left">
                      <h3 className={cn(
                        'font-semibold text-lg transition-colors duration-200',
                        selectedRole === 'admin' ? 'text-blue-700' : 'text-gray-800'
                      )}>
                        {t('login.admin')}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Manage inventory, vendors, and reports
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedRole('vendor')}
                    className={cn(
                      'w-full p-6 rounded-xl border-2 transition-all duration-200 flex items-center space-x-4',
                      selectedRole === 'vendor'
                        ? 'border-green-500 bg-green-50 shadow-lg'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    )}
                  >
                    <div className={cn(
                      'p-3 rounded-full',
                      selectedRole === 'vendor' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
                    )}>
                      <ShoppingBag className="h-8 w-8" />
                    </div>
                    <div className="text-left">
                      <h3 className={cn(
                        'font-semibold text-lg transition-colors duration-200',
                        selectedRole === 'vendor' ? 'text-green-700' : 'text-gray-800'
                      )}>
                        {t('login.vendor')}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Handle billing and customer transactions
                      </p>
                    </div>
                  </button>
                </div>

                <Button 
                  onClick={handleLogin} 
                  className={cn(
                    'w-full py-4 text-lg font-semibold rounded-xl transition-all duration-200',
                    selectedRole === 'admin' 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  )}
                  size="lg"
                >
                  Continue as {selectedRole === 'admin' ? t('login.admin') : t('login.vendor')}
                </Button>

                <p className="text-center text-sm text-gray-500 mt-6">
                  {t('login.mock_user')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
