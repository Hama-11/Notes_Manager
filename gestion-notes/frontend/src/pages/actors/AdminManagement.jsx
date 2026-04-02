import ActorManagementPage from "./ActorManagementPage";

function AdminManagement({ user }) {
  return (
    <ActorManagementPage
      endpoint="admins"
      title="Administrateurs"
      badgeVariant="danger"
      canManage={user?.role === "admin"}
    />
  );
}

export default AdminManagement;
