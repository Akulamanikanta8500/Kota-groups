import React from 'react';
import { MainAdminLoginPage } from './admin/MainAdminLoginPage';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onOpenRegionalWhatsApp?: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onOpenRegionalWhatsApp
}) => {
  if (!isOpen) return null;

  return (
    <MainAdminLoginPage
      onClose={onClose}
      onSuccess={onSuccess}
      onOpenRegionalWhatsApp={onOpenRegionalWhatsApp}
    />
  );
};
