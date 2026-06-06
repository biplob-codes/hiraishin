import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
const page = async () => {
  const user = await getSession();
  if (user) redirect("/dashboard");
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Hello, World!</h1>
      <p>
        If you see this page, it means the Hiraishin web application is working
        correctly and Your are not a logged in user
      </p>
    </div>
  );
};

export default page;
