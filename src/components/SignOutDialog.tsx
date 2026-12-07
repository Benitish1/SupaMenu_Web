import { useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { Modal } from "./ui";
import { useAuth } from "../context/AuthContext";

/** Asks the user to confirm before ending their session. */
export function SignOutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Modal open={open} onClose={onClose} title="Sign out?">
      <p className="text-ink-600">You'll need to sign in again to manage your restaurant and orders.</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-ghost" onClick={onClose}>
          Stay signed in
        </button>
        <button
          className="btn-danger"
          onClick={() => {
            onClose();
            logout();
            navigate("/");
          }}
        >
          <FiLogOut /> Sign out
        </button>
      </div>
    </Modal>
  );
}
