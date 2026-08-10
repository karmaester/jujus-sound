"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./AppNav.module.css";

const LINKS = [
  { href: "/", label: "Melodía → MIDI" },
  { href: "/escalas", label: "Atlas de Escalas" },
  { href: "/acordes", label: "Constructor de Acordes" },
];

/** Shared top navigation, rendered once from the root layout so it appears
 * on every route ("/", "/escalas" and "/acordes"). */
export default function AppNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      <span className={styles.brand}>Juju&rsquo;s Sound</span>
      <div className={styles.links}>
        {LINKS.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={styles.link}
              data-active={active}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
