import Image from "next/image";
import cube from "./icon.svg";

export const github = "https://github.com/siberiacancode";

export function Brand() {
  return (
    <span className="brand">
      <Image src={cube} alt="" width={32} height={32} unoptimized />
      siberiacancode
    </span>
  );
}

export function GitHub() {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.17c-3.22.7-3.9-1.36-3.9-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.29-5.28-1.29-5.28-5.73 0-1.26.45-2.3 1.2-3.11-.12-.29-.52-1.47.11-3.07 0 0 .97-.31 3.2 1.19a11 11 0 0 1 5.8 0c2.22-1.5 3.19-1.19 3.19-1.19.63 1.6.23 2.78.11 3.07.75.81 1.2 1.85 1.2 3.11 0 4.45-2.71 5.43-5.29 5.72.42.36.79 1.06.79 2.15v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  );
}

export function Npm() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 16 16" fill="currentColor">
      <path fillRule="evenodd" d="M0 0h16v16H0zM3 3v10h5V5h2v8h3V3z" />
    </svg>
  );
}
