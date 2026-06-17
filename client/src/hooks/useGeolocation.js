import { useState, useEffect, useCallback } from 'react';

export function useGeolocation(options = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 60000,
  } = options;

  const [state, setState] = useState({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    permission: 'prompt',
    loading: true,
  });

  const [watchId, setWatchId] = useState(null);

  const handleSuccess = useCallback((position) => {
    setState({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      error: null,
      permission: 'granted',
      loading: false,
    });
  }, []);

  const handleError = useCallback((error) => {
    const errorMessages = {
      1: 'Location permission denied. Please enable location access in your browser settings.',
      2: 'Location unavailable. Please try again.',
      3: 'Location request timed out. Please try again.',
    };
    setState((prev) => ({
      ...prev,
      error: errorMessages[error.code] || 'An unknown error occurred.',
      permission: error.code === 1 ? 'denied' : 'prompt',
      loading: false,
    }));
  }, []);

  const requestPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser.',
        loading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
    }

    const id = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      { enableHighAccuracy, timeout, maximumAge }
    );
    setWatchId(id);
  }, [enableHighAccuracy, timeout, maximumAge, handleSuccess, handleError, watchId]);

  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setState((prev) => ({ ...prev, permission: result.state }));
        if (result.state === 'granted') {
          requestPosition();
        } else {
          setState((prev) => ({ ...prev, loading: false }));
        }
        result.addEventListener('change', () => {
          setState((prev) => ({ ...prev, permission: result.state }));
        });
      }).catch(() => {
        requestPosition();
      });
    } else {
      requestPosition();
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  return {
    ...state,
    requestPosition,
  };
}

export default useGeolocation;
