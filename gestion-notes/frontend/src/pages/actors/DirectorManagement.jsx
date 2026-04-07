import ActorManagementPage from "./ActorManagementPage";

function DirectorManagement({ user }) {
  return (
    <ActorManagementPage
      endpoint="directors"
      title="Directeurs des études"
      description="Comptes dedies : chaque directeur se connecte sur la page Connexion avec son email et mot de passe (comme etudiants et enseignants)."
      badgeVariant="primary"
      canManage={user?.role === "admin"}
    />
  );
}

export default DirectorManagement;
