import MyComponent from "@repo/ui/components/MyComponent";
import { prisma } from "@repo/db";

const page = async () => {
  const user = await prisma.user.findFirst();
  return (
    <div className="p-4">
      {user ? <p>Hello, {user.name}!</p> : <p>No user found.</p>}
      <MyComponent />
    </div>
  );
};

export default page;
