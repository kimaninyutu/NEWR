import { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";

export default function DevicesField() {
  const { control, setValue, clearErrors, formState: { errors } } = useFormContext<ContractorFullType>();
  const { fields, append, remove } = useFieldArray({ control, name: "devices" });
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [serial, setSerial] = useState("");
  const [error, setError] = useState("");
  return <section className="space-y-3 text-sm text-[#363146]">
    <div className="flex items-center justify-between gap-3">
      <h3 className="font-medium">Tools and Devices</h3>
      <button type="button" onClick={() => { setAdding(true); setValue("device_editor_open", true); }} disabled={adding} className="rounded bg-[#EEEEF4] px-3 py-1.5 text-xs disabled:opacity-50">Add Device</button>
    </div>
    <p className="text-xs text-[#8B83A4]">Assign devices</p>
    {errors.devices?.message && <p role="alert" className="text-xs text-[#f04c4c]">{errors.devices.message}</p>}
    {!fields.length && <p className="rounded border border-[#DFDFEA] p-4 text-xs">ⓘ No Device assigned yet</p>}
    {fields.map((device, index) => <div key={device.id} className="flex items-center justify-between gap-3 rounded border border-[#DFDFEA] p-3">
      <div><p>{device.name}</p>{device.serial_number && <p className="text-xs text-[#8B83A4]">{device.serial_number}</p>}</div>
      <button type="button" aria-label={`Remove ${device.name}`} onClick={() => remove(index)} className="text-xs text-[#3C329D]">Remove</button>
    </div>)}
    {adding && <div className="space-y-4 rounded border border-[#DFDFEA] p-4">
      <Input label="Device Name" name="device_name" value={name} maxLength={150} onChange={(event) => { setName(event.target.value); setError(""); }} errorMessage={error} placeholder="MacBook Pro" />
      <Input label="Serial Number" name="device_serial" value={serial} maxLength={150} onChange={(event) => setSerial(event.target.value)} optional />
      <div className="flex gap-4">
        <button type="button" className="rounded bg-[#EEEEF4] px-4 py-2 text-xs" onClick={() => { setAdding(false); setValue("device_editor_open", false); clearErrors("devices"); setName(""); setSerial(""); setError(""); }}>Cancel</button>
        <button type="button" className="rounded bg-[#3C329D] px-4 py-2 text-xs text-white" onClick={() => {
          if (!name.trim()) { setError("Device name is required"); return; }
          append({ name: name.trim(), serial_number: serial.trim() }); setAdding(false); setValue("device_editor_open", false); clearErrors("devices"); setName(""); setSerial("");
        }}>Add Device</button>
      </div>
    </div>}
  </section>;
}
