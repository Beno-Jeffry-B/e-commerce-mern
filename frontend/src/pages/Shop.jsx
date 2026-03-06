import { useEffect, useState, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useGetFilteredProductsQuery } from "../redux/api/productApiSlice";
import { useFetchCategoriesQuery } from "../redux/api/categoryApiSlice";

import {
  setCategories,
  setProducts,
  setChecked,
} from "../redux/features/shop/shopSlice";
import Loader from "../components/Loader";
import ProductCard from "./Products/ProductCard";

const Shop = () => {
  const dispatch = useDispatch();
  const { categories, products, checked, radio } = useSelector(
    (state) => state.shop
  );

  const categoriesQuery = useFetchCategoriesQuery();
  const [priceFilter, setPriceFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef();

  const filteredProductsQuery = useGetFilteredProductsQuery({
    checked,
    radio,
    page,
  });

  const lastProductElementRef = useCallback(
    (node) => {
      if (filteredProductsQuery.isFetching) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [filteredProductsQuery.isFetching, hasMore]
  );


  useEffect(() => {
    if (!categoriesQuery.isLoading) {
      dispatch(setCategories(categoriesQuery.data));
    }
  }, [categoriesQuery.data, dispatch]);

  useEffect(() => {
    if (!filteredProductsQuery.isLoading && filteredProductsQuery.data) {
      if (filteredProductsQuery.data.products) {
        setHasMore(filteredProductsQuery.data.hasMore);

        const newProducts = filteredProductsQuery.data.products;

        // Filter products based on price and brand filter if applicable
        const filtered = priceFilter || brandFilter
          ? newProducts.filter((product) => {
            const matchesPrice = priceFilter
              ? product.price.toString().includes(priceFilter) ||
              product.price === parseInt(priceFilter, 10)
              : true;
            const matchesBrand = brandFilter
              ? product.brand === brandFilter
              : true;
            return matchesPrice && matchesBrand;
          })
          : newProducts;

        if (page === 1) {
          dispatch(setProducts(filtered));
        } else {
          dispatch(setProducts([...products, ...filtered]));
        }
      } else {
        // Fallback for before backend loads the new route payload
        dispatch(setProducts(filteredProductsQuery.data));
      }
    }
  }, [filteredProductsQuery.data, dispatch, priceFilter, brandFilter, page]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [checked, radio, priceFilter, brandFilter]);


  const handleBrandClick = (brand) => {
    setBrandFilter(brand);
  };

  const handleCheck = (value, id) => {
    const updatedChecked = value
      ? [...checked, id]
      : checked.filter((c) => c !== id);
    dispatch(setChecked(updatedChecked));
  };

  // Add "All Brands" option to uniqueBrands
  const uniqueBrands = [
    ...Array.from(
      new Set(
        products
          ?.map((product) => product.brand)
          .filter((brand) => brand !== undefined)
      )
    ),
  ];

  const handlePriceChange = (e) => {
    // Update the price filter state when the user types in the input filed
    setPriceFilter(e.target.value);
  };

  return (
    <>
      <div className="container mx-auto ml-[6rem] mt-6">
        <div className="flex md:flex-row gap-8">
          {/* Neo-brutalist Sidebar */}
          <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-5 w-72 h-fit">

            <h2 className="text-xl font-bold uppercase border-b-4 border-black pb-2 mb-4 text-black bg-pink-400 p-2 border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center">
              Categories
            </h2>

            <div className="mb-8">
              {categories?.map((c) => (
                <div key={c._id} className="mb-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`check-${c._id}`}
                      onChange={(e) => handleCheck(e.target.checked, c._id)}
                      className="w-5 h-5 border-2 border-black rounded-none appearance-none checked:bg-pink-500 checked:border-black checked:after:content-['✓'] checked:after:text-white checked:after:block checked:after:text-center checked:after:leading-4"
                    />
                    <label
                      htmlFor={`check-${c._id}`}
                      className="ml-3 text-base font-bold text-black uppercase tracking-wide cursor-pointer"
                    >
                      {c.name}
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold uppercase border-b-4 border-black pb-2 mb-4 text-black bg-yellow-300 p-2 border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center">
              Brands
            </h2>

            <div className="mb-8">
              {uniqueBrands?.map((brand) => (
                <div key={brand} className="flex items-center mb-3">
                  <input
                    type="radio"
                    id={`radio-${brand}`}
                    name="brand"
                    onChange={() => handleBrandClick(brand)}
                    className="w-5 h-5 border-2 border-black rounded-none appearance-none checked:bg-yellow-400 checked:border-black checked:after:content-[''] checked:after:block checked:after:w-2.5 checked:after:h-2.5 checked:after:bg-black checked:after:m-[3px]"
                  />
                  <label
                    htmlFor={`radio-${brand}`}
                    className="ml-3 text-base font-bold text-black uppercase tracking-wide cursor-pointer"
                  >
                    {brand}
                  </label>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold uppercase border-b-4 border-black pb-2 mb-4 text-black bg-cyan-300 p-2 border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center">
              Price
            </h2>

            <div className="mb-6">
              <input
                type="text"
                placeholder="ENTER PRICE"
                value={priceFilter}
                onChange={handlePriceChange}
                className="w-full px-4 py-3 border-4 border-black bg-white text-black font-bold uppercase placeholder-gray-500 focus:outline-none focus:bg-pink-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              />
            </div>

            <div className="pt-4">
              <button
                className="w-full py-3 border-4 border-black bg-white text-black font-bold uppercase tracking-wider shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:translate-x-1 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all hover:bg-gray-100"
                onClick={() => window.location.reload()}
              >
                Reset Filters
              </button>
            </div>
          </div>

          <div className="flex-1 pb-10">
            <h2 className="text-4xl font-black uppercase text-white tracking-widest bg-black p-4 border-4 border-black inline-block shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] mb-8 transform -rotate-1">
              {products?.length || 0} PRODUCTS FOUND
            </h2>
            <div className="flex flex-wrap">
              {products.length === 0 && filteredProductsQuery.isLoading ? (
                <Loader />
              ) : (
                products?.map((p, index) => {
                  if (products.length === index + 1) {
                    return (
                      <div className="p-3" ref={lastProductElementRef} key={p._id}>
                        <ProductCard p={p} />
                      </div>
                    );
                  } else {
                    return (
                      <div className="p-3" key={p._id}>
                        <ProductCard p={p} />
                      </div>
                    );
                  }
                })
              )}
            </div>
            {filteredProductsQuery.isFetching && products.length > 0 && <Loader />}
            {!hasMore && products.length > 0 && (
              <p className="text-center mt-4">No more products to show.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Shop;
