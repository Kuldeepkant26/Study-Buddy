import { ConfirmDialog } from "@/components/ui";
import type { useLogout } from "@/hooks/useLogout";

/** Shown when logging out couldn't save the latest progress to the cloud. */
export function LogoutDialog({ logout }: { logout: ReturnType<typeof useLogout> }) {
  return (
    <ConfirmDialog
      open={logout.unsaved}
      title="Some progress isn't saved yet"
      description="Your latest progress hasn't reached the cloud (you may be offline). If you log out now, it will be lost on this device."
      confirmLabel="Log out anyway"
      cancelLabel="Stay logged in"
      danger
      busy={logout.busy}
      onConfirm={() => logout.run(true)}
      onCancel={logout.dismiss}
    />
  );
}
