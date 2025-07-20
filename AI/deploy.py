import logging
from truefoundry.deploy import (
    NodeSelector,
    NvidiaGPU,
    Service,
    Resources,
    Build,
    Port,
    LocalSource,
    PythonBuild,
)

logging.basicConfig(level=logging.INFO)

service = Service(
    name="ai-server",
    image=Build(
        build_source=LocalSource(),
        build_spec=PythonBuild(
            build_context_path="./",
            pip_packages=[
                "fastapi==0.110.2",
                "sentence-transformers==2.7.0",
                "uvicorn[standard]==0.29.0",
                "sentence-transformers==2.7.0",
                "pinecone-client==3.0.2",
                "openai==1.30.1",
                "pydantic==1.10.13",
            ],
            command="python main.py",
        ),
    ),
    resources=Resources(
        cpu_request=2.0,
        cpu_limit=4.0,
        memory_request=21250,
        memory_limit=25000,
        ephemeral_storage_request=20000,
        ephemeral_storage_limit=100000,
        node=NodeSelector(capacity_type="on_demand"),
        devices=[NvidiaGPU(name="T4", count=1)],
    ),
    env={"KEY": "VALUE"},
    ports=[
        Port(
            port=8000,
            protocol="TCP",
            expose=True,
            app_protocol="http",
            host="ai-server-ws-16-8000.ml.iit-ropar.truefoundry.cloud",
        )
    ],
    replicas=1.0,
    auto_shutdown={"enabled": True, "idle_timeout_seconds": 3600},
)


service.deploy(workspace_fqn="tfy-iitr-az:ws-16", wait=False)
