
import { useEffect, useState } from "react";
const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
export default function TechInbox(){
  const [bookings, setBookings] = useState<any[]>([]);
  useEffect(()=>{ fetch(API + "/api/bookings").then(r=>r.json()).then(d=>setBookings(d.bookings || [])) },[]);
  async function accept(id:string){ await fetch(`${API}/api/bookings/${id}/complete`,{method:"POST"}); alert("تایید شد (اتمام شبیه‌سازی شد)"); setBookings(bookings.filter(b=>b.id!==id)); }
  return (
    <div className="p-6 bg-slate-900 text-slate-100 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-xl font-bold mb-4">صندوق سفارش‌ها</h1>
        <div className="space-y-3">
          {bookings.map((b:any)=>(
            <div key={b.id} className="p-3 bg-white/5 rounded-xl">
              <div className="flex justify-between">
                <div><b>{b.intent}</b> — {b.location?.city}</div>
                <div>{b.status}</div>
              </div>
              <div className="mt-2 text-sm">شرح: {b.text}</div>
              <div className="mt-3 flex gap-2">
                <button onClick={()=>accept(b.id)} className="bg-emerald-500 px-3 py-1 rounded">قبول و علامت اتمام</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
