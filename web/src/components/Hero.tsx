import type { ReactNode } from "react";
import kv from "@/assets/kv-3d.jpg";
import logo from "@/assets/lark-logo.png";
import get from "@/assets/emoji-get.png";
import party from "@/assets/emoji-party.png";
import thumbsup from "@/assets/emoji-thumbsup.png";
import fire from "@/assets/emoji-fire.png";
import { tilt } from "./tilt";

/** The blue 3D opening of the Lark VN library page: words left, artwork right. */
export function Hero({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-8 pb-4 md:grid-cols-[1fr_1.1fr]">
      <div>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight">{title}</h1>
        <p className="mt-3 text-on-bg-muted">{hint}</p>
        <div className="mt-6">{children}</div>
      </div>
      <div className="relative hidden md:block" aria-hidden {...tilt(14)}>
        <img src={kv} alt="" className="kv tilt w-full rounded-[28px]" />
        <span className="float absolute -left-5 -top-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-ink shadow-lg">
          <img src={logo} alt="" className="size-6" /> Lark
        </span>
        <img src={get} alt="" className="float absolute -bottom-5 -left-6 size-12" />
        <img src={party} alt="" className="float absolute -right-4 -top-6 size-11 [animation-delay:-1s]" />
        <img src={thumbsup} alt="" className="float absolute -bottom-6 right-8 size-10 [animation-delay:-2s]" />
        <img src={fire} alt="" className="float absolute -right-6 top-1/2 size-9 [animation-delay:-3s]" />
      </div>
    </div>
  );
}
