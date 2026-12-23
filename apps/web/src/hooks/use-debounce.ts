import { useEffect, useRef, useState } from 'react';

export function useDebounce<T>(value: T, delayMs: number = 500, onSettle?: (value: T) => void): T {
    const [debounced, setDebounced] = useState(value);
    const onSettleRef = useRef(onSettle);

    useEffect(() => {
        onSettleRef.current = onSettle;
    }, [onSettle]);

    useEffect(() => {
        if (Object.is(value, debounced)) return;

        const timer = setTimeout(() => {
            setDebounced(value);
            onSettleRef.current?.(value);
        }, delayMs);

        return () => clearTimeout(timer);
    }, [value, debounced, delayMs]);

    return debounced;
}
