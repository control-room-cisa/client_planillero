import * as React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import WarningIcon from "@mui/icons-material/Warning";
import { Box } from "@mui/material";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmColor?: "error" | "primary" | "secondary" | "inherit";
  /** Acción intermedia opcional (p. ej. "Solo este job") */
  secondaryConfirmText?: string;
  onSecondaryConfirm?: () => void;
  secondaryConfirmColor?: "error" | "primary" | "secondary" | "inherit";
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title = "Confirmar acción",
  message,
  confirmText = "Eliminar",
  cancelText = "Conservar",
  onConfirm,
  onCancel,
  confirmColor = "error",
  secondaryConfirmText,
  onSecondaryConfirm,
  secondaryConfirmColor = "inherit",
}) => {
  const hasSecondary = Boolean(secondaryConfirmText && onSecondaryConfirm);

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningIcon color="warning" />
          {title}
        </Box>
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ whiteSpace: "pre-line" }}>
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: "wrap", gap: 1 }}>
        <Button onClick={onCancel} variant="outlined" color="inherit">
          {cancelText}
        </Button>
        {hasSecondary && (
          <Button
            onClick={onSecondaryConfirm}
            variant="outlined"
            color={secondaryConfirmColor}
          >
            {secondaryConfirmText}
          </Button>
        )}
        <Button
          onClick={onConfirm}
          variant="contained"
          color={confirmColor}
          autoFocus
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
