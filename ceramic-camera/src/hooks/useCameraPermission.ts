import { useState, useEffect } from 'react';
import { useCameraPermissions } from 'expo-camera';

export type PermissionStatus = 'undetermined' | 'granted' | 'denied';

export function useCameraPermission() {
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<PermissionStatus>('undetermined');

  useEffect(() => {
    if (!permission) return;
    if (permission.granted) {
      setStatus('granted');
    } else if (permission.canAskAgain === false) {
      setStatus('denied');
    } else {
      setStatus('undetermined');
    }
  }, [permission]);

  return { status, requestPermission };
}
