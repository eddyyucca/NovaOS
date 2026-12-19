IMAGE := nova-builder
# ISO target adalah amd64. Di Mac Apple Silicon build berjalan lewat emulasi (lambat).
PLATFORM := linux/amd64

.PHONY: iso builder shell test clean

builder:
	docker build --platform $(PLATFORM) -t $(IMAGE) build/

iso: builder
	docker run --rm --privileged --platform $(PLATFORM) -v $(PWD):/nova $(IMAGE)

shell: builder
	docker run --rm -it --privileged --platform $(PLATFORM) -v $(PWD):/nova --entrypoint bash $(IMAGE)

test:
	cd cli && PYTHONPATH=. python3 -m unittest discover -s tests -v

clean:
	rm -rf out
