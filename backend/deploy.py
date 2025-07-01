import logging
from truefoundry.deploy import (
    Build,
    Service,
    NvidiaGPU,
    Port,
    PythonBuild,
    NodeSelector,
    Resources,
    LocalSource,
)

logging.basicConfig(level=logging.INFO)

service = Service(
    name="node-server",
    image=Build(
        build_source=LocalSource(),
        build_spec=PythonBuild(build_context_path="./", command="node server.js"),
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
            port=3000,
            protocol="TCP",
            expose=True,
            app_protocol="http",
            host="node-server-ws-16-3000.ml.iit-ropar.truefoundry.cloud",
        )
    ],
    replicas=1.0,
)


service.deploy(workspace_fqn="tfy-iitr-az:ws-16", wait=False)
