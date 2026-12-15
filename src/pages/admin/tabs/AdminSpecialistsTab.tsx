import React, { useState } from "react";
import { useApp, useCurrentSpecialist } from "../../../context/AppContext";
import { Specialist } from "../../../types";
import { api } from "../../../services/api";
import { isPasswordSecure } from "../../../services/auth";
import {
  ALLOWED_EMAIL_DOMAIN,
  ConfirmModalConfig,
  getAdminRevokeError,
  getDeleteSpecialistError,
  buildToggleAdminConfirm,
  buildAdminCheckboxConfirm,
  useSpecialistFormState,
  useSpecialistsTableState,
} from "./specialistsHelpers";
import { SpecialistFormPanel } from "./SpecialistFormPanel";
import { SpecialistsMobileList } from "./SpecialistsMobileList";
import { SpecialistsDesktopTable } from "./SpecialistsDesktopTable";
import {
  SpecialistsHeader,
  SpecialistsStatusBanners,
  SpecialistsFilterToolbar,
  SpecialistsPaginationFooter,
  SpecialistsModals,
} from "./SpecialistsToolbarAndPagination";

export const AdminSpecialistsTab: React.FC = () => {
  const { specialists, addSpecialist, updateSpecialist, deleteSpecialist } = useApp();
  const currentSpecialist = useCurrentSpecialist();

  const {
    isAdding, setIsAdding, editingSpec,
    name, setName, email, setEmail, title, setTitle, role, setRole,
    guidance, setGuidance, isAdmin, setIsAdmin, avatarBg, setAvatarBg,
    avatarUrl, setAvatarUrl, avatarError, setAvatarError, customPassword, setCustomPassword,
    resetForm, populateForEdit,
  } = useSpecialistFormState();

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    searchQuery, setSearchQuery, filterRole, setFilterRole, filterGuidance, setFilterGuidance,
    sortField, setSortField, sortDirection, setSortDirection, setCurrentPage, pageSize, setPageSize,
    sortedSpecialists, totalPages, safeCurrentPage, paginatedSpecialists, clearAllFilters, isFiltered,
  } = useSpecialistsTableState(specialists);

  const [confirmModal, setConfirmModal] = useState<ConfirmModalConfig | null>(null);
  const [resetModalSpec, setResetModalSpec] = useState<Specialist | null>(null);
  const [tempPasswordGenerated, setTempPasswordGenerated] = useState<string | null>(null);

  const showTempSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const showTempError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 4000);
  };

  const handleStartEdit = (spec: Specialist) => {
    populateForEdit(spec);
    setSuccessMessage(null);
    setErrorMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normEmail = email.trim().toLowerCase();
    if (!normEmail.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) {
      setErrorMessage(`Adres e-mail musi należeć do domeny @${ALLOWED_EMAIL_DOMAIN}`);
      return;
    }

    if (customPassword.trim()) {
      const pwdValidation = isPasswordSecure(customPassword.trim(), normEmail);
      if (!pwdValidation.valid) {
        setErrorMessage(pwdValidation.message || "Hasło nie spełnia wymagań bezpieczeństwa.");
        return;
      }
    }

    const baseData = {
      name: name.trim(),
      email: normEmail,
      title: title.trim(),
      role: role.trim(),
      guidanceType: guidance,
      isAdmin,
      avatarBg,
      avatarUrl: avatarUrl.trim() || undefined,
    };

    try {
      if (editingSpec) {
        const updated: Specialist = { ...editingSpec, ...baseData };
        await api.admin.updateSpecialist(editingSpec.id, {
          ...updated,
          newPassword: customPassword.trim() || undefined,
        });
        updateSpecialist(updated);
        showTempSuccess(`Zaktualizowano profil specjalisty ${updated.name}`);
      } else {
        const created = await api.admin.createSpecialist({
          ...baseData,
          initialPassword: customPassword.trim() || undefined,
        });
        addSpecialist(created);
        showTempSuccess(`Dodano nowego specjalistę: ${created.name}`);
      }
      resetForm();
    } catch (err: any) {
      setErrorMessage(err.message || "Błąd podczas zapisywania profilu");
    }
  };

  const handleDelete = (spec: Specialist) => {
    const guardError = getDeleteSpecialistError(spec.id, currentSpecialist.id);
    if (guardError) {
      showTempError(guardError);
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: "Usuwanie specjalisty",
      variant: "danger",
      confirmText: "Usuń konto",
      description: `Czy na pewno chcesz bezpowrotnie usunąć konto specjalisty ${spec.name} (${spec.email})?`,
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          await api.admin.deleteSpecialist(spec.id);
          deleteSpecialist(spec.id);
          showTempSuccess(`Usunięto konto specjalisty ${spec.name}`);
        } catch (err: any) {
          setErrorMessage(err.message || "Błąd usuwania specjalisty");
        }
      },
    });
  };

  const handleResetPassword = (spec: Specialist) => {
    setConfirmModal({
      isOpen: true,
      title: "Resetowanie hasła",
      variant: "warning",
      confirmText: "Zresetuj hasło",
      description: `Czy na pewno chcesz zresetować hasło dla specjalisty ${spec.name} (${spec.email})?\n\nDotychczasowe hasło przestanie działać i zostanie wygenerowane nowe hasło tymczasowe.`,
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          const res = await api.admin.resetSpecialistPassword(spec.id);
          setResetModalSpec(spec);
          setTempPasswordGenerated(res.temporaryPassword || "Pfron2026!");
        } catch (err: any) {
          showTempError(err.message || "Błąd podczas resetowania hasła");
        }
      },
    });
  };

  const promptToggleAdmin = (spec: Specialist) => {
    const guardError = getAdminRevokeError(spec.id, currentSpecialist.id, spec.isAdmin);
    if (guardError) {
      showTempError(guardError);
      return;
    }

    const willBeAdmin = !spec.isAdmin;
    setConfirmModal(
      buildToggleAdminConfirm(spec, willBeAdmin, async () => {
        setConfirmModal(null);
        try {
          const updated: Specialist = { ...spec, isAdmin: willBeAdmin };
          await api.admin.updateSpecialist(spec.id, updated);
          updateSpecialist(updated);
          if (editingSpec?.id === spec.id) setIsAdmin(willBeAdmin);
          showTempSuccess(
            willBeAdmin
              ? `Nadano uprawnienia administratora dla ${spec.name}`
              : `Odebrano uprawnienia administratora dla ${spec.name}`
          );
        } catch (err: any) {
          showTempError(err.message || "Błąd podczas zmiany uprawnień");
        }
      })
    );
  };

  const handleAdminCheckboxChange = (checked: boolean) => {
    if (!checked && editingSpec) {
      const guardError = getAdminRevokeError(editingSpec.id, currentSpecialist.id, true);
      if (guardError) {
        showTempError(guardError);
        return;
      }
    }

    const needsConfirm = editingSpec ? checked !== Boolean(editingSpec.isAdmin) : checked;
    if (!needsConfirm) {
      setIsAdmin(checked);
      return;
    }

    setConfirmModal(
      buildAdminCheckboxConfirm(editingSpec, checked, () => {
        setIsAdmin(checked);
        setConfirmModal(null);
      })
    );
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in">
      <SpecialistsHeader
        totalCount={specialists.length}
        showAddButton={!isAdding && !editingSpec}
        onStartAdd={() => {
          resetForm();
          setIsAdding(true);
        }}
      />

      <SpecialistsStatusBanners successMessage={successMessage} errorMessage={errorMessage} />

      {(isAdding || editingSpec) && (
        <SpecialistFormPanel
          editingSpec={editingSpec}
          name={name}
          email={email}
          title={title}
          role={role}
          guidance={guidance}
          isAdmin={isAdmin}
          avatarBg={avatarBg}
          avatarUrl={avatarUrl}
          avatarError={avatarError}
          customPassword={customPassword}
          onNameChange={setName}
          onEmailChange={setEmail}
          onTitleChange={setTitle}
          onRoleChange={setRole}
          onGuidanceChange={setGuidance}
          onAvatarBgChange={setAvatarBg}
          onAvatarUrlChange={setAvatarUrl}
          onAvatarErrorChange={setAvatarError}
          onCustomPasswordChange={setCustomPassword}
          onAdminCheckboxChange={handleAdminCheckboxChange}
          onSubmit={handleSave}
          onCancel={resetForm}
        />
      )}

      <SpecialistsFilterToolbar
        searchQuery={searchQuery}
        filterRole={filterRole}
        filterGuidance={filterGuidance}
        sortField={sortField}
        sortDirection={sortDirection}
        filteredCount={sortedSpecialists.length}
        totalCount={specialists.length}
        isFiltered={isFiltered}
        onSearchChange={setSearchQuery}
        onFilterRoleChange={setFilterRole}
        onFilterGuidanceChange={setFilterGuidance}
        onSortChange={(field, dir) => {
          setSortField(field);
          setSortDirection(dir);
        }}
        onClearAllFilters={clearAllFilters}
      />

      <SpecialistsMobileList
        specialists={paginatedSpecialists}
        currentSpecialistId={currentSpecialist.id}
        isFiltered={isFiltered}
        onClearFilters={clearAllFilters}
        onToggleAdmin={promptToggleAdmin}
        onResetPassword={handleResetPassword}
        onEdit={handleStartEdit}
        onDelete={handleDelete}
      />

      <SpecialistsDesktopTable
        specialists={paginatedSpecialists}
        currentSpecialistId={currentSpecialist.id}
        isFiltered={isFiltered}
        onClearFilters={clearAllFilters}
        onToggleAdmin={promptToggleAdmin}
        onResetPassword={handleResetPassword}
        onEdit={handleStartEdit}
        onDelete={handleDelete}
      />

      {sortedSpecialists.length > 0 && (
        <SpecialistsPaginationFooter
          safeCurrentPage={safeCurrentPage}
          pageSize={pageSize}
          totalCount={sortedSpecialists.length}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      )}

      <SpecialistsModals
        resetModalSpec={resetModalSpec}
        tempPasswordGenerated={tempPasswordGenerated}
        confirmModal={confirmModal}
        onCloseResetModal={() => {
          setResetModalSpec(null);
          setTempPasswordGenerated(null);
        }}
        onCloseConfirmModal={() => setConfirmModal(null)}
      />
    </div>
  );
};
