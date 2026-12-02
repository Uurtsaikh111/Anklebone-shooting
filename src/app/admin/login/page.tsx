import Link from "next/link";
import LoginForm from "./LoginForm";
export default function LoginPage() {
  return <main className="hero-pattern flex min-h-screen flex-col items-center justify-center px-4 py-12">
    <Link href="/" className="mb-8 text-sm text-[#e5ddcd] hover:text-white">← Нүүр хуудас</Link>
    <div className="mb-7 text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-[#c5a66e] text-3xl text-[#dfbf7e]">ᠮ</div><p className="page-kicker mt-5">ҮНДЭСНИЙ НЭГДСЭН СИСТЕМ</p><h1 className="section-title mt-3 text-3xl font-bold">Админ нэвтрэх</h1><p className="mt-2 text-sm text-[#d9dfd6]">Зөвхөн эрх бүхий ажилтан нэвтэрнэ.</p></div>
    <LoginForm />
    <p className="mt-8 text-[10px] tracking-[.2em] text-[#c9b88f]">ӨВ СОЁЛ · ӨВЛӨН УЛАМЖЛАЛ</p>
  </main>;
}
