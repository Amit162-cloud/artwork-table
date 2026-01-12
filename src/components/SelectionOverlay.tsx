import { OverlayPanel } from "primereact/overlaypanel";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { useRef, useState } from "react";

interface Props {
  onApply: (count: number) => void;
}

export default function SelectionOverlay({ onApply }: Props) {
  const ref = useRef<OverlayPanel>(null);
  const [value, setValue] = useState("");

  return (
    <>
      <Button
        label="Custom Select"
        icon="pi pi-sliders-h"
        onClick={(e) => ref.current?.toggle(e)}
        className="mb-2"
      />

      <OverlayPanel ref={ref}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <InputText
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Rows count"
          />
          <Button
            label="Apply"
            onClick={() => {
              const n = parseInt(value);
              if (!isNaN(n) && n > 0) {
                onApply(n);
                ref.current?.hide();
                setValue("");
              }
            }}
          />
        </div>
      </OverlayPanel>
    </>
  );
}
