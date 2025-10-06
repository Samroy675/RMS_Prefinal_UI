import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { getApplicantById, updateApplication } from '../../services/api/applications';
import type { Application } from '../../data';
import InterviewScheduleModal from '../../components/HRComponents/InterviewScheduler';
import type { InterviewData } from '../../components/HRComponents/InterviewScheduler';
import { useHR } from '../../contexts/HRContext';
import { createInterviewForApplication } from '../../services/api/interviews';
import { toast } from 'react-toastify';

const statusMap: Record<number, string> = {
  0: 'Applied',
  1: 'UnderReview',
  2: 'InterviewScheduled',
  3: 'InProgress',
  4: 'Selected',
  5: 'Rejected',
};
// The Application type must be defined elsewhere or provided here.
// Assuming it's something like:
interface JobDetails {
  jobId: number;
  jobTitle: string;
  yearsExperience: string;
  numberOfRounds: number;
  numberOfOpenings: number;
  requiredSkills: string[];
}
interface Application {
  applicationId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  currentRound: string;
  keywordScore: number;
  resumePath: string;
  job: JobDetails;
}

const Applicant: React.FC = () => {
  const { applicantId } = useParams<{ applicantId: string }>();
  const [applicant, setApplicant] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [applicantStatus, setApplicantStatus] = useState('');
  const { applications, jobs, fetchApplications, users, fetchUsers, createInterviewForApplicant } = useHR();

  const handleOpenScheduleModal = async () => {

    await fetchUsers();
    console.log("User roles:", users.map(user => user.Role));
    console.log("Role types:", users.map(user => typeof user.Role));
    setShowScheduleModal(true);
  };

  useEffect(() => {
    const fetchApplicant = async () => {
      try {
        const data = await getApplicantById(Number(applicantId));
        setApplicant(data);
        setApplicantStatus(data.status);
      } catch (error) {
        console.error("Failed to fetch applicant", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicant();
  }, [applicantId]);

  const getStatusBadge = (status?: string | number) => {
    const finalStatus = statusMap[Number(status)] || status || 'UnderReview';
    switch (finalStatus) {
      case 'InterviewScheduled':
        return <span className="badge bg-success">Interview Scheduled</span>;
      case 'InProgress':
        return <span className="badge bg-warning text-dark">In Progress</span>;
      case 'Applied':
        return <span className="badge bg-primary">Applied</span>;
      case 'Rejected':
        return <span className="badge bg-danger">Rejected</span>;
      default:
        return <span className="badge bg-secondary">{status}</span>;
    }
  };

  const handleScheduleInterview = async (interviewData: InterviewData) => {
    try {
      await createInterviewForApplication(interviewData.applicationId, interviewData);
      setApplicantStatus('InterviewScheduled');
      toast.success(`Interview scheduled successfully for ${applicant?.firstName} ${applicant?.lastName}!`);
    } catch (error) {
      console.error("Failed to create interview for applicant", error);
      toast.error('Failed to schedule interview.');
    }
  };

  const handleRejectApplicant = async () => {
    if (!window.confirm(`Are you sure you want to reject ${applicant?.firstName} ${applicant?.lastName}?`)) return;
    try {
      await updateApplication(applicant.applicationId);
      toast.success('${applicant?.firstName} ${applicant?.lastName} has been rejected.');
      setApplicantStatus('Rejected'); // update local state if needed
    } catch (error) {
      console.error("Failed to reject applicant", error);
      toast.error("Failed to reject applicant. Please try again.");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!applicant) return <p>Applicant not found</p>;

  const job = applicant?.job;


  console.log("Applications:", applications);
  console.log("Jobs:", jobs);
  console.log("Applicant:", applicant);

  return (
    <div className="container-fluid py-4">
      <div className="mb-4">
        <Link to={`/hr/dashboard`} className="btn btn-link text-decoration-none p-0 mb-3">
          <button className="btn btn-primary ">Back to Applicants</button>
        </Link>
      </div>

      <div className="row">
        {/* Main Content (left side) */}
        <div className="col-lg-8">
          {/* Applicant Header */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <div className="row align-items-center">
                <div className="col">
                  <div className="d-flex align-items-center mb-3">
                    <h2 className="mb-0 me-3">{applicant.firstName} {applicant.lastName}</h2>
                    {getStatusBadge(applicantStatus)}
                  </div>
                  <div className="text-muted">
                    <div className="mb-1">{applicant.email}</div>
                    <div>{applicant.phone}</div>
                  </div>
                </div>
                <div className="col-auto text-end">
                  <small className="text-muted">ID: {applicant.applicationId}</small>
                </div>
              </div>
            </div>
          </div>

          {/* Application Details */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h5 className="card-title fw-bold mb-3">Application Details</h5>
                  <div className="row mb-2">
                    <div className="col-sm-5 text-muted">Applied:</div>
                    <div className="col-sm-7">{new Date(applicant.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div className="row mb-2">
                    <div className="col-sm-5 text-muted">Last Updated:</div>
                    <div className="col-sm-7">{new Date(applicant.updatedAt).toLocaleDateString()}</div>
                  </div>
                  <div className="row mb-2">
                    <div className="col-sm-5 text-muted">Current Round:</div>
                    <div className="col-sm-7">{applicant.currentRound}</div>
                  </div>
                  <div className="row">
                    <div className="col-sm-5 text-muted">Keyword Score:</div>
                    <div className="col-sm-7">
                      <span className={`fw-bold ${applicant.keywordScore >= 8 ? 'text-success' : applicant.keywordScore >= 6 ? 'text-warning' : 'text-danger'}`}>
                        {applicant.keywordScore}/100
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h5 className="card-title fw-bold mb-3">Position Applied</h5>
                  <div className="row mb-2">
                    <div className="col-sm-5 text-muted">Role:</div>
                    <div className="col-sm-7 fw-bold">{job?.jobTitle}</div>
                  </div>
                  <div className="row mb-2">
                    <div className="col-sm-5 text-muted">Experience:</div>
                    <div className="col-sm-7">{job?.yearsExperience} Years of Experience </div>
                  </div>
                  <div className="row">
                    <div className="col-sm-5 text-muted">Rounds:</div>
                    <div className="col-sm-7">{job?.numberOfRounds} Rounds</div>
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* Resume */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-3">Resume</h5>
              {applicant.resumePath ? (
                <div className="d-flex align-items-center">
                  <Download size={20} className="text-muted me-2" />
                  {/* <span className="text-muted me-2">{applicant.resumePath.split('/').pop()}</span> Display filename only */}
                  <a href={applicant.resumePath} target="_blank" rel="noopener noreferrer" className="btn btn-link text-decoration-none p-0">
                    Download
                  </a>
                </div>
              ) : (
                <p className="text-muted">No resume uploaded.</p>
              )}
            </div>
          </div>

          {/* Interview History */}
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-3">Interview History</h5>
              <p className="text-muted">No interviews scheduled yet.</p>
            </div>
          </div>
        </div>

        {/* Actions Sidebar (right side) */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white border-0">
              <h5 className="card-title fw-bold mb-0">Actions</h5>
            </div>
            <div className="card-body">
              <button
                className="btn btn-outline-success btn-lg w-100 mb-3"
                onClick={handleOpenScheduleModal}
                disabled={applicantStatus === 'Rejected'}
              >
                Schedule Interview
              </button>
              <button
                className="btn btn-outline-danger btn-lg w-100"
                onClick={handleRejectApplicant}

                disabled={applicantStatus === 'Rejected'}
              >
                Reject Applicant
              </button>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-0">
              <h5 className="card-title fw-bold mb-0">
                Interview Feedback
              </h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <strong className="text-muted">Experience:</strong> {job?.yearsExperience}
              </div>
              <div className="mb-3">
                <strong className="text-muted">Openings:</strong> {job?.numberOfOpenings}
              </div>
              <div className="mb-4">
                <strong className="text-muted">Rounds:</strong> {job?.numberOfRounds}
              </div>

              <h6 className="fw-bold mb-2">Required Skills</h6>
              <div className="d-flex flex-wrap gap-1">
                {job?.requiredSkills?.map((skill, index) => (
                  <span key={index} className="badge bg-light text-dark border small">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showScheduleModal && (
        <InterviewScheduleModal
          show={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          onSchedule={handleScheduleInterview}
          applicantName={`${applicant.firstName} ${applicant.lastName}`}
          applicantemail={`${applicant.email}`}
          interviewers={users.filter(user => user.role === 2)}
          applicationId={applicant.applicationId}  />
      )}
    </div>
  );
};

export default Applicant;