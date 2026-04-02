import ActorManagementPage from "./ActorManagementPage";

function ProfessorManagement({ user }) {
  return (
    <ActorManagementPage
      endpoint="professors"
      title="Professeurs"
      badgeVariant="primary"
      canManage={user?.role === "admin"}
    />
  );
}

export default ProfessorManagement;
