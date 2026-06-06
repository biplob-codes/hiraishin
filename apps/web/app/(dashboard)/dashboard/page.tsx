import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import React from "react";

const Dashboard = async () => {
  const user = await getSession();
  if (!user) redirect("/");
  return (
    <div>
      Welcome {user.name} - {user.email}
    </div>
  );
};

export default Dashboard;
