import {
  ArrowRight, CloudUpload, Eye, EyeOff, GitBranch, Layers, LayoutDashboard,
  LockKeyhole, LogOut, Mail, Plus, Settings, UserRound, Wallet,
} from 'lucide-react'

const icons = {
  arrow: ArrowRight, upload: CloudUpload, eye: Eye, hidden: EyeOff, branch: GitBranch,
  workspaces: Layers, grid: LayoutDashboard, lock: LockKeyhole, logout: LogOut,
  mail: Mail, plus: Plus, settings: Settings, user: UserRound, budget: Wallet,
}

export default function Icon({ name }) {
  const Symbol = icons[name]
  return <Symbol size={19} strokeWidth={1.8} aria-hidden="true" />
}
