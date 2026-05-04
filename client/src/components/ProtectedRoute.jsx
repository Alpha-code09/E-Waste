const ProtectedRoute = ({ canAccess, fallback, children }) => {
  if (!canAccess) {
    return fallback;
  }

  return children;
};

export default ProtectedRoute;
