import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password?: string;
  role: number;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

const EditProfile: React.FC = () => {
  const [formData, setFormData] = useState<UserProfile>({
    userId: 0,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: 0,
    createdAt: "",
    updatedAt: "",
    isActive: true,
  });
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = sessionStorage.getItem("rms_token");
      if (!token) {
        alert("You must login first");
        navigate("/login");
        return;
      }

      try {
        const res = await fetch("http://localhost:5109/api/candidate/Profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });


        const data = await res.json();
        setFormData({ ...data, password: "" });
        setLoading(false);
      } catch (err) {
        console.error(err);
        navigate("/login");
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = sessionStorage.getItem("rms_token");
    if (!token) {
      alert("You must login first");
      navigate("/login");
      return;
    }

    try {
      const updatedData = { ...formData, updatedAt: new Date().toISOString() };
      const res = await fetch("http://localhost:5109/api/candidate/Profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });

      if (!res.ok) {
        throw new Error("Failed to update profile");
      }

      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Error updating profile.");
    }
  };

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card shadow-sm w-100" style={{ maxWidth: "600px" }}>
        {/* Only one heading inside card header */}
        {/* <div className="card-header bg-primary text-white text-center fs-4">
          Edit Profile
        </div> */}
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="firstName"
                className="form-control"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="lastName"
                className="form-control"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Password (Leave blank to keep same)
              </label>
              <input
                type="password"
                name="password"
                className="form-control"
                value={formData.password || ""}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Update Profile
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
