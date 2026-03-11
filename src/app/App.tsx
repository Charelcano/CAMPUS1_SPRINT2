import { RouterProvider } from "react-router";
import { router } from "./routes.tsx";

export default function App() {
  return (
    <div className="w-full h-screen bg-gray-50">
      <RouterProvider router={router} />
    </div>
  );
}