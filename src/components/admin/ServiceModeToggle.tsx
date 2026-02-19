import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { 
  getCurrentServiceMode, 
  switchToTypeScript, 
  switchToSpringBoot,
  serviceModeDebug 
} from '@/services/serviceSelector';
import { 
  AlertTriangle, 
  CheckCircle, 
  Settings, 
  RefreshCw,
  Info 
} from 'lucide-react';

interface ServiceModeInfo {
  currentMode: 'typescript' | 'springboot';
  isTypeScriptMode: boolean;
  isSpringBootMode: boolean;
  enableTypeScriptFallback: boolean;
  enableRuntimeSwitching: boolean;
  typescriptServiceUrl: string;
}

export function ServiceModeToggle() {
  const [serviceModeInfo, setServiceModeInfo] = useState<ServiceModeInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  const currentMode = getCurrentServiceMode();

  useEffect(() => {
    fetchServiceModeInfo();
  }, []);

  const fetchServiceModeInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to get info from Spring Boot backend
      const response = await fetch('http://localhost:8080/api/service-mode/info');
      if (response.ok) {
        const data = await response.json();
        setServiceModeInfo(data);
      } else {
        // Fallback to local info
        setServiceModeInfo({
          currentMode,
          isTypeScriptMode: serviceModeDebug.isTypeScript,
          isSpringBootMode: serviceModeDebug.isSpringBoot,
          enableTypeScriptFallback: false,
          enableRuntimeSwitching: true,
          typescriptServiceUrl: 'http://localhost:3000/api'
        });
      }
    } catch (err) {
      setError('Failed to fetch service mode info');
      console.error('Error fetching service mode info:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchMode = async (newMode: 'typescript' | 'springboot') => {
    if (newMode === currentMode) return;

    try {
      setSwitching(true);
      setError(null);

      // Try to switch via Spring Boot API
      const response = await fetch('http://localhost:8080/api/service-mode/switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `mode=${newMode}`,
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // Switch locally
          if (newMode === 'typescript') {
            switchToTypeScript();
          } else {
            switchToSpringBoot();
          }
        } else {
          setError(result.message);
        }
      } else {
        // Fallback to local switching
        if (newMode === 'typescript') {
          switchToTypeScript();
        } else {
          switchToSpringBoot();
        }
      }
    } catch (err) {
      setError('Failed to switch service mode');
      console.error('Error switching service mode:', err);
      
      // Fallback to local switching
      if (newMode === 'typescript') {
        switchToTypeScript();
      } else {
        switchToSpringBoot();
      }
    } finally {
      setSwitching(false);
    }
  };

  const handleHealthCheck = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8080/api/service-mode/health');
      if (response.ok) {
        const health = await response.json();
        console.log('Service health:', health);
      }
    } catch (err) {
      console.error('Health check failed:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !serviceModeInfo) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            Loading service mode info...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Service Mode Control
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Current Mode Display */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <h3 className="font-semibold">Current Service Mode</h3>
            <p className="text-sm text-muted-foreground">
              {currentMode === 'typescript' ? 'TypeScript (Direct Database)' : 'Spring Boot (Java Backend)'}
            </p>
          </div>
          <Badge variant={currentMode === 'typescript' ? 'default' : 'secondary'}>
            {currentMode === 'typescript' ? 'TypeScript' : 'Spring Boot'}
          </Badge>
        </div>

        {/* Service Mode Switch */}
        <div className="space-y-3">
          <h3 className="font-semibold">Switch Service Mode</h3>
          <div className="flex gap-2">
            <Button
              variant={currentMode === 'typescript' ? 'default' : 'outline'}
              onClick={() => handleSwitchMode('typescript')}
              disabled={switching}
              className="flex-1"
            >
              {switching && currentMode !== 'typescript' && (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              )}
              TypeScript Mode
            </Button>
            <Button
              variant={currentMode === 'springboot' ? 'default' : 'outline'}
              onClick={() => handleSwitchMode('springboot')}
              disabled={switching}
              className="flex-1"
            >
              {switching && currentMode !== 'springboot' && (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              )}
              Spring Boot Mode
            </Button>
          </div>
        </div>

        {/* Service Information */}
        {serviceModeInfo && (
          <div className="space-y-3">
            <h3 className="font-semibold">Service Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">TypeScript Service:</span>
                <Badge variant={serviceModeInfo.isTypeScriptMode ? 'default' : 'outline'} className="ml-2">
                  {serviceModeInfo.isTypeScriptMode ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Spring Boot Service:</span>
                <Badge variant={serviceModeInfo.isSpringBootMode ? 'default' : 'outline'} className="ml-2">
                  {serviceModeInfo.isSpringBootMode ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Runtime Switching:</span>
                <Badge variant={serviceModeInfo.enableRuntimeSwitching ? 'default' : 'outline'} className="ml-2">
                  {serviceModeInfo.enableRuntimeSwitching ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Fallback Support:</span>
                <Badge variant={serviceModeInfo.enableTypeScriptFallback ? 'default' : 'outline'} className="ml-2">
                  {serviceModeInfo.enableTypeScriptFallback ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchServiceModeInfo}
            disabled={loading}
            className="flex-1"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh Info
          </Button>
          <Button
            variant="outline"
            onClick={handleHealthCheck}
            disabled={loading}
            className="flex-1"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Health Check
          </Button>
        </div>

        {/* Help Information */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Service Modes:</strong><br />
            • <strong>TypeScript:</strong> Direct database access (original implementation)<br />
            • <strong>Spring Boot:</strong> Java backend with REST API<br />
            <br />
            <strong>Note:</strong> Switching modes will reload the page to apply changes.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
