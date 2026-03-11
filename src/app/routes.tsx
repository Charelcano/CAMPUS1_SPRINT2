import { createBrowserRouter } from "react-router";
import { DesktopLayout } from "./components/DesktopLayout";
import { NotFound } from "./components/NotFound";
import { AdmissionsPage } from "./admissions/pages/AdmissionsPage";

// Lazy placeholder for existing desktop pages
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-64">
      <h2 className="text-2xl font-bold text-gray-700">{title}</h2>
      <p className="text-gray-400 mt-2">This page is under construction.</p>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AdmissionsPage />,
  },
  {
    path: "/admissions",
    element: <AdmissionsPage />,
  },
  {
    path: "/desktop",
    element: <DesktopLayout><PlaceholderPage title="Dashboard" /></DesktopLayout>,
  },
  {
    path: "/desktop/profile",
    element: <DesktopLayout><PlaceholderPage title="Profile" /></DesktopLayout>,
  },
  {
    path: "/desktop/admissions",
    element: (
      <DesktopLayout>
        <AdmissionsPage />
      </DesktopLayout>
    ),
  },
  {
    path: "/desktop/course-details",
    element: <DesktopLayout><PlaceholderPage title="Course Details" /></DesktopLayout>,
  },
  {
    path: "/desktop/evaluation",
    element: <DesktopLayout><PlaceholderPage title="Evaluation" /></DesktopLayout>,
  },
  {
    path: "/desktop/curriculum",
    element: <DesktopLayout><PlaceholderPage title="Curriculum" /></DesktopLayout>,
  },
  {
    path: "/desktop/course-offerings",
    element: <DesktopLayout><PlaceholderPage title="Course Offerings" /></DesktopLayout>,
  },
  {
    path: "/desktop/schedule",
    element: <DesktopLayout><PlaceholderPage title="Schedule" /></DesktopLayout>,
  },
  {
    path: "/desktop/enrollment",
    element: <DesktopLayout><PlaceholderPage title="Enrollment" /></DesktopLayout>,
  },
  {
    path: "/desktop/online-enrollment",
    element: <DesktopLayout><PlaceholderPage title="Online Enrollment" /></DesktopLayout>,
  },
  {
    path: "/desktop/balance-payment",
    element: <DesktopLayout><PlaceholderPage title="Balance & Payment" /></DesktopLayout>,
  },
  {
    path: "/desktop/advised-courses",
    element: <DesktopLayout><PlaceholderPage title="Advised Courses" /></DesktopLayout>,
  },
  {
    path: "/desktop/deficiencies",
    element: <DesktopLayout><PlaceholderPage title="Deficiencies" /></DesktopLayout>,
  },
  {
    path: "/desktop/requirement-checklist",
    element: <DesktopLayout><PlaceholderPage title="Requirement Checklist" /></DesktopLayout>,
  },
  {
    path: "/desktop/events",
    element: <DesktopLayout><PlaceholderPage title="Events" /></DesktopLayout>,
  },
  {
    path: "/desktop/graduation",
    element: <DesktopLayout><PlaceholderPage title="Graduation" /></DesktopLayout>,
  },
  {
    path: "/desktop/help",
    element: <DesktopLayout><PlaceholderPage title="Help" /></DesktopLayout>,
  },
  {
    path: "/desktop/settings",
    element: <DesktopLayout><PlaceholderPage title="Settings" /></DesktopLayout>,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
