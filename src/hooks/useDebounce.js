// This small hook delays validation updates while the user is typing, so the form feedback feels less noisy.

import { useEffect, useState } from "react";

// Delay rapid input updates so the UI feels less noisy while typing.
export default function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, value]);

  return debouncedValue;
}
