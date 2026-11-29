import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
export const taka = (n: number) => `৳${n.toLocaleString("bn-BD")}`;
