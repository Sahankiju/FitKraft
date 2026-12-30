import { createBrowserRouter, Navigate } from "react-router-dom";

import RootLayout from "../layouts/rootLayouts";
import AdminLayout from "../layouts/adminRootLayout";

import HomePage from "../page/home/homePage";
import AboutPage from "../page/about/aboutPage";
import ContactPage from "../page/contact/contactPage";
import SignIn from "../page/login/login";
import Register from "../page/register/register";
import VerifyEmail from "../page/verifications/verifyEmail";
import NotFound from "../page/NotFound/notFound";
import ProductPage from "../page/product/productPage";
import { productPageLoader } from "../page/product/productPage.Loader";
import ProductDetail from "../page/productDetail/productDetail";
import { productDetailLoader } from "../page/productDetail/productDetail.Loader";
import MeasurementPage from "../page/measurement/measurementPage";
import { measurementLoader } from "../page/measurement/measurement.Loader";
import CustomisationsPage from "../page/Customisations/CustomisationsPage";
import ProfilePage from "../page/profile/profilePage";


import AdminRoute from "./adminRoute";
import RouteError from "./routeError";

import Dashboard from "../components/admin/adminDashboard";
import AdminProduct from "../page/admin/adminProduct";
import AdminProductAdd from "../components/admin/adminProductAdd";
import AdminCategory from "../page/admin/adminCategory";
import AdminCategoryAdd from "../components/admin/adminCategoryAdd";
import CartPage from "../page/cart/cartPage";
import CheckoutPage from "../page/checkout/checkoutPage";
import OrderDetailPage from "../page/orders/orderDetailPage";
import OrdersPage from "../page/orders/orderPage";
import { homePageLoader } from "../page/home/homePage.Loader";
import AdminOrders from "../page/admin/adminOrders";

function HydrateFallback() {
  return <div>Loading...</div>;
}

export const router = createBrowserRouter([
  {
    HydrateFallback,
    children: [
      {
        index: true,
        element: <Navigate to="/home" replace />,
      },
      {
        path: "/home",
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: <HomePage />,
            loader: homePageLoader,
            errorElement: <RouteError />,
          },
        ],
      },
      {
        path: "/about",
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: <AboutPage />,
          },
        ],
      },
      {
        path: "/contact",
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: <ContactPage />,
          },
        ],
      },
      {
        path: "/profile",
        element: <RootLayout />,
        children: [{ index: true, element: <ProfilePage /> }],
      },
      {
        path: "/product",
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: <ProductPage />,
            loader: productPageLoader,
            errorElement: <RouteError />,
          },
          {
            path: ":id",
            element: <ProductDetail />,
            loader: productDetailLoader,
            errorElement: <RouteError />,
          },
        ],
      },
      {
        path: "/measurements",
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: <MeasurementPage />,
            loader: measurementLoader,
            errorElement: <RouteError />,
          },
        ],
      },
      { path: "/cart", element: <RootLayout />, children: [{ index: true, element: <CartPage /> }] },
      { path: "/checkout", element: <RootLayout />, children: [{ index: true, element: <CheckoutPage /> }] },
      {
        path: "/orders",
        element: <RootLayout />,
        children: [
          { index: true, element: <OrdersPage /> },
          { path: ":id", element: <OrderDetailPage /> },
        ],
      },
      {
        path: "/admin",
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                index: true,
                element: <Dashboard />,
              },
              {
                path: "customisation",
                element: <CustomisationsPage />,
              },
              {
                path: "categories",
                children: [
                  {
                    index: true,
                    element: <AdminCategory />,
                  },
                  {
                    path: "add",
                    element: <AdminCategoryAdd />,
                  },
                ],
              },
              {
                path: "products",
                children: [
                  {
                    index: true,
                    element: <AdminProduct />,
                  },
                  {
                    path: "add",
                    element: <AdminProductAdd />,
                  },
                ],
              },
              {
                path: "orders",
                element: <AdminOrders />,
              },
            ],
          },
        ],
      },
      {
        path: "/login",
        element: <SignIn />,
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/verifyEmail",
        element: <VerifyEmail />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);