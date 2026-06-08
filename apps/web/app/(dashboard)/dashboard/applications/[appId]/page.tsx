import { redirect } from "next/navigation";
interface ApplicationDetailsProps {
  params: Promise<{ appId: string }>;
}
const ApplicationDetails = async ({ params }: ApplicationDetailsProps) => {
  const { appId } = await params;
  redirect(`/dashboard/applications/${appId}/endpoints`);
};

export default ApplicationDetails;
