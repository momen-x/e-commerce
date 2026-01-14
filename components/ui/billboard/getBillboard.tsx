import defaultBillboard from "@/app/_public/default_billboard.jpg";
const getBillboard = async ({ id }: { id: string }) => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/billboard/${id}`
  );
  const data = await response.json();

  if (data.billboard && data.billboard.imageUrl && data.billboard.label) {
    return (
      <div className="relative w-full h-75 md:h-80 lg:h-90 overflow-hidden rounded-lg">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
          style={{ backgroundImage: `url(${data.billboard.imageUrl})` }}
        >
          {/* Dark overlay for better text visibility */}
          <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Label Text */}
        <div className="relative h-full flex items-center justify-center px-4">
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white  text-center drop-shadow-lg">
            {data.billboard.label}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-75 md:h-80 lg:h-90 overflow-hidden rounded-lg">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
        style={{ backgroundImage: `url(${defaultBillboard.src})` }}
      >
        {/* Dark overlay for better text visibility */}
        <div className="absolute inset-0 bg-black/30"></div>
      </div>

      {/* Label Text */}
      <div className="relative h-full flex items-center justify-center px-4">
        <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white  text-center drop-shadow-lg">
          Explore Our Collections
        </h2>
      </div>
    </div>
  );
};

export default getBillboard;
