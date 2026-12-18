import useT from "../../i18n/useT";
import "./ConfirmDialog.css";

/**
 * Shared confirmation modal for critical/destructive user-web actions
 * (RULES.md: "any critical action should ask for approval with a modal
 * like 'Are sure about ...?'") - mirrors personnel-web's own ConfirmDialog
 * component/props shape exactly.
 * Props:
 *   - open: boolean, whether the dialog is visible
 *   - title: string, dialog title
 *   - message: string, confirmation message
 *   - onConfirm: callback() when user confirms
 *   - onCancel: callback() when user cancels
 */
function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  const t = useT();

  if (!open) {
    return null;
  }

  return (
    <div className="confirm-dialog-overlay" onClick={onCancel}>
      <div className="confirm-dialog-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-header">
          <h2 className="confirm-dialog-title">{title}</h2>
        </div>
        <div className="confirm-dialog-content">
          <p className="confirm-dialog-message">{message}</p>
        </div>
        <div className="confirm-dialog-actions">
          <button
            className="confirm-dialog-btn confirm-dialog-cancel"
            onClick={onCancel}
          >
            {t("common.cancel")}
          </button>
          <button
            className="confirm-dialog-btn confirm-dialog-confirm"
            onClick={onConfirm}
          >
            {t("common.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
