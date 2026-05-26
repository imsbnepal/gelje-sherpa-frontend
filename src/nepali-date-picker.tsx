import React, { useEffect, useRef } from "react";
import "@sajanm/nepali-date-picker/dist/nepali.datepicker.v5.0.6.min.css";

interface NepaliDatepickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
    id?: string;
    name?: string;
    label?: string;
    value?: string;
    onChange?: (value: string) => void;
}

const NepaliDatepicker: React.FC<NepaliDatepickerProps> = ({ id, name, value, onChange, className, ...props }) => {


    const inputRef = useRef(null);
    const initializedRef = useRef(false);

    useEffect(() => {
        const el = inputRef.current;
        if (el && !initializedRef.current) {
            // Intercept internal updates to .value by the Vanilla JS plugin to notify React safely
            const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
            const nativeGetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.get;

            Object.defineProperty(el, "value", {
                set: function (val) {
                    if (nativeSetter) nativeSetter.call(el, val);
                    // Emit a standard input event so React's synthetic onChange picks it up naturally
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                },
                get: function () {
                    if (nativeGetter) return nativeGetter.call(el);
                    return "";
                }
            });

            // @ts-ignore
            el.NepaliDatePicker({ dateFormat: "YYYY-MM-DD", ndpYear: true, ndpMonth: true });
            initializedRef.current = true;
        }
    }, []);

    return (
        <input
            ref={inputRef}
            type="text"
            id="nepali-datepicker"
            name={name}
            value={value || ""}
            placeholder="Select Neplai Date "
            className={className || "w-full px-4 py-3 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"}
            autoComplete="off"
        />
    );
};

export default NepaliDatepicker;


