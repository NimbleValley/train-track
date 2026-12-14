import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";
import { supabase } from '../utils/supabase'

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Train Track" },
    { name: "description", content: "Let's track some trains." },
  ];
}

export default function Home() {
  return <Welcome />;
}
