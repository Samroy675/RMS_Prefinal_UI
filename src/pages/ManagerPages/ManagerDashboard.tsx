import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useJobs } from '../../contexts/JobContext';
import Navbar from '../../components/Navbar';
import JobStats from '../../components/ManagerComponents/JobStats';
import JobTable from '../../components/ManagerComponents/JobTable';
import { useNavigate } from "react-router-dom";
import ConfirmModal from '../../Helpers/ConfirmModal';

const ManagerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { jobs, deleteJob, loading } = useJobs();
  const navigate = useNavigate();

  const [showConfirm, setShowConfirm] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    setJobToDelete(id);
    setShowConfirm(true);
  };

  const confirmDelete = () => {
    if (jobToDelete !== null) {
      deleteJob(jobToDelete);
      setJobToDelete(null);
      setShowConfirm(false);
    }
  };

  const cancelDelete = () => {
    setJobToDelete(null);
    setShowConfirm(false);
  };

  if (loading) {
    return <p className="text-muted">Loading jobs...</p>;
  }

  return (
    <>
      <div className="container-fluid py-4">
        {/* Header */}
        <div className="row mb-4">
          <div className="col-md-8">
            <h1 className="h3 mb-3" style={{ color: "#1e3a8a" }}>
              Manager Dashboard
            </h1>
            <p className="text-muted">
              Manage job requirements and track their approval status
            </p>
          </div>
          <div className="col-md-4 text-end">
            <button
              className="btn btn-primary"
              onClick={() => navigate("create-job")}
            >
              + Create New Job
            </button>
          </div>
        </div>

        {/* Stats */}
        <JobStats jobRequirements={jobs} />

        {/* Table */}
        <JobTable
          jobRequirements={jobs}
          onEdit={(job) => navigate(`edit-job/${job.requirementId}`, { state: job })}
          onDelete={handleDelete}
        />
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        show={showConfirm}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        message="Are you sure you want to delete this job requirement?"
      />
    </>
  );
};

export default ManagerDashboard;