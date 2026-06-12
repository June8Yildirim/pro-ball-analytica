import { FaGithub, FaXTwitter } from 'react-icons/fa6'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-outline-var px-4 pb-14 pt-10 text-outline">
      <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm">
          &copy; {year} Pro-Ball Analytica. All rights reserved.
        </p>
        <p className="m-0 text-sm">Built with TanStack Start</p>
      </div>
      <div className="mt-4 flex justify-center gap-4">
        <a
          href="https://x.com/tan_stack"
          target="_blank"
          rel="noreferrer"
          className="rounded-xl p-2 text-outline transition hover:text-on-surface"
          aria-label="Follow TanStack on X"
        >
          <FaXTwitter size={24} />
        </a>
        <a
          href="https://github.com/TanStack"
          target="_blank"
          rel="noreferrer"
          className="rounded-xl p-2 text-outline transition hover:text-on-surface"
          aria-label="TanStack on GitHub"
        >
          <FaGithub size={24} />
        </a>
      </div>
    </footer>
  )
}
