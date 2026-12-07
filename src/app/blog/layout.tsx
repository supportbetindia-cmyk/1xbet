import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    absolute: "1xBet Blog | Latest Sports Betting & Casino News India",
  },
  description:
    "Read the latest articles about sports betting, online casino games, cricket betting tips and 1xBet platform updates. Stay informed with 1xBet India blog.",
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
