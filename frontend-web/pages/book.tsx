
import { useState } from "react";
const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export default function BookPage() {
  const [symptoms, setSymptoms] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [deviceType, setDeviceType] = useState("washing_machine");
  const [city, setCity] = useState("تهران");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  function handleFilesChange(e:any) {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files).slice(0, 5));
  }
  async function createBooking() {
    setLoading(true);
    setResult(null);
    try {
      const payload = { customer_id: "anon", text: `${deviceType} | symptoms: ${symptoms} | error_code: ${errorCode}`, location: { city }, preferred_time: "هر زمان" };
      const r = await fetch(`${API}/api/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then(res => res.json());
      if (!r?.booking?.id) throw new Error("ایجاد سفارش موفقیت‌آمیز نبود.");
      const bookingId = r.booking.id;
      for (const f of files) {
        const fd = new FormData();
        fd.append("booking_id", bookingId);
        fd.append("filename", f.name);
        fd.append("notes", symptoms || errorCode || deviceType);
        fd.append("file", f);
        await fetch(`${API}/api/triage/image`, { method: "POST", body: fd });
      }
      const cost = await fetch(`${API}/api/bookings/${bookingId}/cost_breakdown`).then(res => res.json());
      setResult({ bookingId, cost });
    } catch (err:any) {
      setResult({ error: err?.message || "خطا" });
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen p-6 bg-slate-900 text-slate-100">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-extrabold mb-4">ثبت سفارش تعمیر لوازم خانگی</h1>
        <div className="card p-4 mb-4 bg-slate-800 rounded-2xl border border-slate-700">
          <label className="block mb-2">دستگاه
            <select value={deviceType} onChange={e => setDeviceType(e.target.value)} className="mt-1 w-full bg-slate-700 p-2 rounded-lg">
              <option value="washing_machine">ماشین لباسشویی</option>
              <option value="dishwasher">ماشین ظرفشویی</option>
              <option value="fridge">یخچال</option>
              <option value="ac">کولر گازی</option>
              <option value="microwave">مایکروویو</option>
            </select>
          </label>
          <label className="block mb-2">علائم
            <textarea value={symptoms} onChange={e => setSymptoms(e.target.value)} rows={3} className="mt-1 w-full bg-slate-700 p-2 rounded-lg" />
          </label>
          <label className="block mb-2">کد خطا
            <input value={errorCode} onChange={e => setErrorCode(e.target.value)} className="mt-1 w-full bg-slate-700 p-2 rounded-lg" placeholder="مثلاً E1 یا E02" />
          </label>
          <label className="block mb-2">شهر
            <input value={city} onChange={e => setCity(e.target.value)} className="mt-1 w-full bg-slate-700 p-2 rounded-lg" />
          </label>
          <label className="block mb-2">آپلود عکس/ویدئو
            <input type="file" multiple accept="image/*,video/*" onChange={handleFilesChange} className="mt-1 w-full" />
          </label>
          <div className="flex gap-2 mt-3">
            <button onClick={createBooking} disabled={loading} className="bg-emerald-500 px-4 py-2 rounded-xl shadow">
              {loading ? "در حال ایجاد..." : "ایجاد سفارش و مشاهده برآورد"}
            </button>
            <button onClick={() => { setSymptoms(""); setErrorCode(""); setFiles([]); }} className="bg-slate-700 px-4 py-2 rounded-xl">پاک کردن</button>
          </div>
        </div>

        {result && (
          <div className="card p-4 bg-slate-800 rounded-2xl border border-slate-700">
            {result.error ? (
              <p className="text-red-400">❌ {result.error}</p>
            ) : (
              <>
                <p>✅ سفارش ایجاد شد: <b>{result.bookingId}</b></p>
                <h3 className="mt-3 font-semibold">برآورد هزینه (شفاف)</h3>
                <div className="mt-2 text-sm grid grid-cols-2 gap-2">
                  <div>اجرت پایه: {result.cost?.breakdown.base_labor?.toLocaleString()} تومان</div>
                  <div>قطعات (تخمینی): {result.cost?.breakdown.parts_estimate?.toLocaleString()} تومان</div>
                  <div>ایاب و ذهاب: {result.cost?.breakdown.travel_fee?.toLocaleString()} تومان</div>
                  <div>ضریب فوریت: {result.cost?.breakdown.urgency_multiplier}</div>
                  <div>زیرجمع: {result.cost?.breakdown.subtotal?.toLocaleString()} تومان</div>
                  <div>کارمزد پلتفرم: {result.cost?.breakdown.platform_fee?.toLocaleString()} تومان</div>
                </div>
                <p className="mt-3 text-lg font-bold">جمع کل: {result.cost?.breakdown.total?.toLocaleString()} تومان</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
