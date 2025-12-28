import NavigationItem from "./navigation-item";

export const navigationItems = [
    {
        href: "/",
        label: "Thuis"
    },
    {
        href: "/about",
        label: "Over ons"
    },
    {
        href: "/contact",
        label: "Contact"
    }
]

export default function Navigation() {
    return (
        <nav className="hidden lg:flex items-center w-max overflow-hidden gap-2 bg-[var(--navigation-bar)] rounded-full">
            {navigationItems.map((item) => (
                <NavigationItem key={item.href} href={item.href} label={item.label} />
            ))}
        </nav>
    );
}