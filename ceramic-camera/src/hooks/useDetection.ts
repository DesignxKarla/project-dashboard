import { useEffect, useRef, useState, useCallback } from 'react';
import type { CameraView } from 'expo-camera';
import type { CameraSettings, DetectionState } from '../types';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

function pickRandom(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useDetection(
  cameraRef: React.RefObject<CameraView | null>,
  settings: CameraSettings,
  enabled: boolean
): DetectionState {
  const [state, setState] = useState<DetectionState>({
    status: 'idle',
    phrase: null,
    errorMessage: null,
  });

  const pendingRef = useRef(false);
  const phraseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const detect = useCallback(async () => {
    if (!enabled || pendingRef.current) return;
    if (!settings.apiKey) {
      setState({ status: 'no-key', phrase: null, errorMessage: null });
      return;
    }
    if (!cameraRef.current) return;

    pendingRef.current = true;
    setState(prev => ({ ...prev, status: 'detecting' }));

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: true,
        skipProcessing: true,
      });

      if (!photo?.base64) {
        pendingRef.current = false;
        return;
      }

      const response = await fetch(ANTHROPIC_URL, {
        method: 'POST',
        headers: {
          'x-api-key': settings.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 10,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: {
                    type: 'base64',
                    media_type: 'image/jpeg',
                    data: photo.base64,
                  },
                },
                {
                  type: 'text',
                  text: 'Is there a ceramic figure in this image? Answer YES or NO only.',
                },
              ],
            },
          ],
        }),
      });

      const data = await response.json();
      const answer: string = data?.content?.[0]?.text?.trim().toUpperCase() ?? '';

      if (answer.startsWith('YES')) {
        const phrase = pickRandom(settings.phrases);

        if (phraseTimerRef.current) clearTimeout(phraseTimerRef.current);

        setState({ status: 'detected', phrase, errorMessage: null });

        phraseTimerRef.current = setTimeout(() => {
          setState(prev => (prev.status === 'detected' ? { ...prev, status: 'idle', phrase: null } : prev));
        }, 5000);
      } else {
        setState({ status: 'idle', phrase: null, errorMessage: null });
      }
    } catch (err) {
      setState({
        status: 'error',
        phrase: null,
        errorMessage: err instanceof Error ? err.message : 'Detection failed',
      });
    } finally {
      pendingRef.current = false;
    }
  }, [cameraRef, settings, enabled]);

  useEffect(() => {
    if (!enabled) {
      setState({ status: 'idle', phrase: null, errorMessage: null });
      return;
    }

    const interval = setInterval(detect, settings.detectionIntervalMs);
    return () => {
      clearInterval(interval);
      if (phraseTimerRef.current) clearTimeout(phraseTimerRef.current);
    };
  }, [detect, enabled, settings.detectionIntervalMs]);

  return state;
}
