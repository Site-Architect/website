import { db } from "@/lib/db";
import { user, projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import UserTable from "./user-table";

export type UserWithProjects = {
    id: string;
    name: string;
    email: string;
    role: string;
    emailVerified: boolean;
    image: string | null;
    stripeCustomerId: string | null;
    maxProjects: number;
    createdAt: Date;
    updatedAt: Date;
    projects: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
};

export default async function ClientManage() {
    // Fetch all users
    const allUsers = await db.select().from(user);
    
    // Fetch projects for each user
    const usersWithProjects: UserWithProjects[] = await Promise.all(
        allUsers.map(async (u) => {
            const userProjects = await db
                .select()
                .from(projects)
                .where(eq(projects.ownerId, u.id));
            
            return {
                ...u,
                projects: userProjects,
            };
        })
    );

    return <UserTable users={usersWithProjects} />;
}

