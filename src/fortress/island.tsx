"use client";
import Fortress from "./Fortress";
export default function F({ slug, name }: { slug: string; name: string }) {
  return <Fortress slug={slug} name={name} mode="island" />;
}
