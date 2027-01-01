import React, { useEffect, useRef } from "react";

// Controlled <select> whose selection also sticks when the change comes
// from programmatic/automated interaction. React's synthetic onChange can
// be deduplicated by its value tracker when the DOM value was set
// directly before the event is dispatched, which silently resets the
// select to its placeholder. A native DOM listener bypasses that tracker,
// so both real user picks and programmatic changes reach state.
const NativeSelect = ({ value, onChangeValue, children, ...rest }) => {
  const selectRef = useRef(null);
  const handlerRef = useRef(onChangeValue);
  handlerRef.current = onChangeValue;
  const lastRef = useRef({ value: null, time: 0 });

  const emit = (nextValue) => {
    const now = Date.now();
    // Native listener + React onChange fire for the same pick; dedupe.
    if (lastRef.current.value === nextValue && now - lastRef.current.time < 300) {
      return;
    }
    lastRef.current = { value: nextValue, time: now };
    handlerRef.current?.(nextValue);
  };
  const emitRef = useRef(emit);
  emitRef.current = emit;

  useEffect(() => {
    const el = selectRef.current;
    if (!el) return undefined;
    const listener = (event) => emitRef.current(event.target.value);
    el.addEventListener("change", listener);
    el.addEventListener("input", listener);
    return () => {
      el.removeEventListener("change", listener);
      el.removeEventListener("input", listener);
    };
  }, []);

  return (
    <select
      {...rest}
      ref={selectRef}
      value={value}
      onChange={(event) => emit(event.target.value)}
    >
      {children}
    </select>
  );
};

export default NativeSelect;
