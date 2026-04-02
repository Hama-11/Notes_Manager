import ActorManagementPage from "./ActorManagementPage";

function StudentManagement({ user }) {
  return (
    <ActorManagementPage
      endpoint="students"
      title="Etudiants"
      badgeVariant="success"
      canManage={user?.role === "admin"}
    />
  );
}

export default StudentManagement;
