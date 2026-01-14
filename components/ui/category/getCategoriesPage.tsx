
import Header from "@/components/shared/Header";

const getCategoriesPages = async () => {
  const categories = await fetch(
    "https://e-commerce-admin-dashboard-three.vercel.app/api/09b0a706-0cf5-4792-a2e1-317b089fcba0/category"
  );
  const data = await categories.json();


  return (
    <div>
      <Header categories={data.categories} />
    </div>
  );
};

export default getCategoriesPages;
