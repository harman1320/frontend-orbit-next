import { useState, useEffect } from "react";
import { useRouter } from "next/router";

import { getUserRepositories } from "@/api";

export default function UserRepo() {
  const [repos, setRepos] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const fetchRepos = async () => {
      const id = localStorage.getItem("id");

      try {
        const data = await getUserRepositories(id);

        setRepos(data.repositories);
      } catch (err) {
        console.error("Error while fetching repositories : ", err);
      }
    };

    fetchRepos();
  }, []);

  const handleClick = (id) => {
    router.push(`/repo/${id}`);
  };

  return (
    <div>
      {repos.map((r) => {
        return (
          <div key={r._id}>
            {r.name}
            <button onClick={() => handleClick(r._id)}>See</button>
          </div>
        );
      })}
    </div>
  );
}
