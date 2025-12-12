"use client";

import { useRef, useState, useTransition, useActionState } from "react";
import { saveField } from "@/lib/action";
import { type putBlobResult } from "@vercel/blob";
import { IoCloudUploadOutline, IoTrashOutline } from "react-icons/io5";
import Image from "next/image";
import { Amenities, SportType } from "@/lib/definitions"; // Pake yang dari lib/definitions tadi ya
import clsx from "clsx";

const CreateForm = ({ amenities }: { amenities: Amenities[] }) => {
  const inputFileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const handleUpload = () => {
    if (!inputFileRef.current?.files) return null;
    const file = inputFileRef.current.files[0];
    const formData = new FormData();
    formData.set("file", file);
    startTransition(async () => {
      try {
        const response = await fetch("/api/upload", {
          method: "PUT",
          body: formData,
        });
        const data = await response.json();
        if (response.status !== 200) {
          setMessage(data.message);
          return;
        }
        // Kalo pake opsi upload lokal, sesuaikan response-nya
        // const img = data as putBlobResult;
        setImage(data.url); // <-- Ambil URL langsung biar aman
        setMessage("");
      } catch (error) {
        console.log(error);
        setMessage("Upload failed.");
      }
    });
  };

  const deleteImage = (image: string) => {
    startTransition(async () => {
      try {
        await fetch(`/api/upload/?imageUrl=${image}`, {
          method: "DELETE",
        });
        setImage("");
      } catch (error) {
        console.log(error);
      }
    });
  };

  const [state, formAction, isPending] = useActionState(
    saveField.bind(null, image),
    null
  );

  return (
    <form action={formAction}>
      <div className="grid md:grid-cols-12 gap-5">
        <div className="col-span-8 bg-white p-6 shadow-md rounded-lg border border-gray-200">
          <h3 className="text-lg font-bold mb-4 text-gray-800">
            Field Details
          </h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Field Name
            </label>
            <input
              type="text"
              name="name"
              className="py-2 px-4 rounded-md border border-gray-300 w-full focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              placeholder="e.g. Lapangan Futsal A"
            />
            <div aria-live="polite" aria-atomic="true">
              <span className="text-sm text-red-500 mt-1 block">
                {state?.error?.name}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={6}
              className="py-2 px-4 rounded-md border border-gray-300 w-full focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              placeholder="Describe the field facilities..."
            ></textarea>
            <div aria-live="polite" aria-atomic="true">
              <span className="text-sm text-red-500 mt-1 block">
                {state?.error?.description}
              </span>
            </div>
          </div>

          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amenities
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {amenities.map((item) => (
                <div
                  className="flex items-center p-2 border border-gray-100 rounded hover:bg-gray-50 transition"
                  key={item.id}
                >
                  <input
                    type="checkbox"
                    name="amenities"
                    defaultValue={item.id}
                    id={`amenity-${item.id}`}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor={`amenity-${item.id}`}
                    className="ms-2 text-sm font-medium text-gray-700 capitalize cursor-pointer"
                  >
                    {item.name}
                  </label>
                </div>
              ))}
            </div>
            <div aria-live="polite" aria-atomic="true">
              <span className="text-sm text-red-500 mt-1 block">
                {state?.error?.amenities}
              </span>
            </div>
          </div>
        </div>

        <div className="col-span-4 space-y-5">
          {/* Upload Section */}
          <div className="bg-white p-6 shadow-md rounded-lg border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Field Image
            </label>
            <input type="hidden" name="image" value={image} />
            <label
              htmlFor="input-file"
              className={clsx(
                "flex flex-col items-center justify-center aspect-video border-2 border-dashed rounded-lg cursor-pointer transition relative overflow-hidden",
                image
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:bg-gray-50 bg-white"
              )}
            >
              <div className="flex flex-col items-center justify-center text-gray-500 z-10 p-4 text-center">
                {image ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault(); // Biar ga kebuka file dialog
                      deleteImage(image);
                    }}
                    className="flex items-center justify-center bg-red-600 size-8 rounded-full absolute right-2 top-2 text-white hover:bg-red-700 shadow-md transition z-50"
                    title="Delete Image"
                  >
                    <IoTrashOutline className="size-5" />
                  </button>
                ) : (
                  <>
                    <IoCloudUploadOutline className="size-10 text-blue-500 mb-2" />
                    <p className="mb-1 text-sm font-bold text-gray-700">
                      Click to upload
                    </p>
                    {message ? (
                      <p className="text-xs text-red-500 font-medium">
                        {message}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500">
                        Max: 4MB (JPG, PNG)
                      </p>
                    )}
                  </>
                )}
              </div>

              {!image ? (
                <input
                  type="file"
                  ref={inputFileRef}
                  onChange={handleUpload}
                  id="input-file"
                  className="hidden"
                  disabled={pending}
                />
              ) : (
                <Image
                  src={image}
                  alt="Field Image"
                  fill
                  className="object-cover"
                />
              )}
            </label>
            <div aria-live="polite" aria-atomic="true">
              <span className="text-sm text-red-500 mt-1 block">
                {state?.error?.image}
              </span>
            </div>
          </div>

          {/* Details Section */}
          <div className="bg-white p-6 shadow-md rounded-lg border border-gray-200">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sport Type
              </label>
              <select
                name="type"
                className="py-2 px-4 rounded-md border border-gray-300 w-full bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                defaultValue=""
              >
                <option value="" disabled>
                  Select Type...
                </option>
                {Object.values(SportType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, " ").charAt(0).toUpperCase() +
                      type.replace(/_/g, " ").slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
              <div aria-live="polite" aria-atomic="true">
                <span className="text-sm text-red-500 mt-1 block">
                  {state?.error?.type}
                </span>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                name="address"
                className="py-2 px-4 rounded-md border border-gray-300 w-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Full address.."
              />
              <div aria-live="polite" aria-atomic="true">
                <span className="text-sm text-red-500 mt-1 block">
                  {state?.error?.address}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  name="capacity"
                  className="py-2 px-4 rounded-md border border-gray-300 w-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. 10"
                />
                <div aria-live="polite" aria-atomic="true">
                  <span className="text-sm text-red-500 mt-1 block">
                    {state?.error?.capacity}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price/Hour
                </label>
                <input
                  type="number"
                  name="pricePerHour"
                  className="py-2 px-4 rounded-md border border-gray-300 w-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. 50000"
                />
                <div aria-live="polite" aria-atomic="true">
                  <span className="text-sm text-red-500 mt-1 block">
                    {state?.error?.pricePerHour}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* General Message */}
          {state?.message ? (
            <div
              className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-sm"
              role="alert"
            >
              <p className="font-bold">Error</p>
              <p>{state.message}</p>
            </div>
          ) : null}

          {/* TOMBOL SAVE YANG UDAH KITA FIX */}
          <button
            type="submit"
            className={clsx(
              "w-full py-3 px-6 text-white font-bold rounded-lg shadow-lg transition duration-200 transform hover:-translate-y-1",
              isPending
                ? "bg-gray-400 cursor-not-allowed opacity-70"
                : "bg-blue-600 hover:bg-blue-700 hover:shadow-xl"
            )}
            disabled={isPending || pending}
          >
            {isPending ? "Saving Data..." : "Save Field"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default CreateForm;
